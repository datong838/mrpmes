
void BitBtn2Click(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 *puVar3;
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
  puStack_1c = &UNK_00a05832;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  FUN_00404894(&uStack_c);
  puVar3 = &uStack_10;
  uVar2 = 0;
  cVar1 = FUN_007c8020(*(undefined4 *)PTR_DAT_00a7d6e4,param_1 + 0x370,&uStack_8,0,uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x344),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x340) + 200))(*(int **)(param_1 + 0x340),1);
  }
  *in_FS_OFFSET = uVar2;
  FUN_004048b8(&uStack_c,2,puVar3,&UNK_00a05839);
  return;
}

