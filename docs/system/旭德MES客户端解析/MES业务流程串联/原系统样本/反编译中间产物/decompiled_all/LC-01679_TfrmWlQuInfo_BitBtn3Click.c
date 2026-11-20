
void BitBtn3Click(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_009744ec;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar3 = 0;
  uVar2 = 0;
  cVar1 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,&uStack_8,0,0,0,0,0,0,0,&uStack_10,0,
                       &uStack_c);
  if (cVar1 != '\0') {
    FUN_004048e8(param_1 + 0x3a8,uStack_8);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x334) + 200))(*(int **)(param_1 + 0x334),1);
  }
  *in_FS_OFFSET = uVar2;
  FUN_004048b8(&uStack_10,3,uVar3,&UNK_009744f3);
  return;
}

