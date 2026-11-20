
void BitBtn5Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  bool bVar3;
  undefined4 uStack_18;
  undefined1 *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &LAB_00a45ee1;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x434,&uStack_8);
  bVar3 = cVar2 == '\0';
  if (!bVar3) {
    FUN_00404c90(*(undefined4 *)(param_1 + 0x434),"020501");
    if (bVar3) {
      (**(code **)(**(int **)(param_1 + 0x408) + 200))(*(int **)(param_1 + 0x408),1);
    }
    else {
      (**(code **)(**(int **)(param_1 + 0x408) + 200))(*(int **)(param_1 + 0x408),0);
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),uStack_8);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = 0;
  puStack_14 = &LAB_00a45ee8;
  uStack_18 = 0xa45ee0;
  FUN_00404894(&uStack_8,0,puVar1);
  return;
}

