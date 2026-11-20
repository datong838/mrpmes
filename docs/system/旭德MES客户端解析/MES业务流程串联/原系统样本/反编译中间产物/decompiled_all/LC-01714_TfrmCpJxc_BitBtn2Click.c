
void BitBtn2Click(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_007ae4da;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  uVar3 = 0;
  uVar2 = 0xffffffff;
  cVar1 = FUN_005b2b14(*(undefined4 *)PTR_DAT_00a7e0dc,&uStack_8,0,0xffffffff,0,0,0,0xbff00000,0,0,
                       0xffffffff);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x3e0) + 200))(*(int **)(param_1 + 0x3e0),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3e4),uStack_8);
  }
  *in_FS_OFFSET = uVar2;
  FUN_00404894(&uStack_8,uVar2,uVar3,&UNK_007ae4e1);
  return;
}

